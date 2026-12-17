
const mongoose = require("mongoose");
const Donation = require("../models/Donation");

const ALLOWED_CATEGORIES = Donation.CATEGORIES;
const ALLOWED_UNITS = Donation.UNITS;
const MAX_IMAGE_DATA_LENGTH = 3 * 1024 * 1024;
const DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const isNonEmptyString = (val) =>
    typeof val === "string" && val.trim().length > 0;

const normalizeAllergens = (value) => {
    if (value === undefined || value === null) return [];
    const items = Array.isArray(value) ? value : String(value).split(",");

    return items
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean)
        .slice(0, 20);
};

const validateImageUrl = (value) => {
    if (value === undefined) return { valid: true, value: undefined };
    if (value === null || value === "") return { valid: true, value: "" };

    if (typeof value !== "string") {
        return { valid: false, message: "Invalid image format" };
    }

    const trimmed = value.trim();
    if (!trimmed) return { valid: true, value: "" };

    if (trimmed.startsWith("data:")) {
        if (trimmed.length > MAX_IMAGE_DATA_LENGTH) {
            return {
                valid: false,
                message: "Image is too large. Please upload an image smaller than 2 MB."
            };
        }

        if (!DATA_IMAGE_REGEX.test(trimmed)) {
            return {
                valid: false,
                message: "Unsupported image type. Use JPG, PNG, or WEBP."
            };
        }

        return { valid: true, value: trimmed };
    }

    if (/^https?:\/\/\S+$/i.test(trimmed) && trimmed.length <= 2048) {
        return { valid: true, value: trimmed };
    }

    return { valid: false, message: "Invalid image URL or data URI" };
};

const validateDonationInput = (body, existing = null) => {
    const foodName = body.foodName !== undefined ? body.foodName : existing?.foodName;
    const category = body.category !== undefined ? body.category : existing?.category;
    const description = body.description !== undefined ? body.description : existing?.description ?? "";
    const quantity = body.quantity !== undefined ? body.quantity : existing?.quantity;
    const unit = body.unit !== undefined ? body.unit : existing?.unit;
    const preparedAt = body.preparedAt !== undefined ? body.preparedAt : existing?.preparedAt;
    const expiresAt = body.expiresAt !== undefined ? body.expiresAt : existing?.expiresAt;
    const pickupAddress = body.pickupAddress !== undefined ? body.pickupAddress : existing?.pickupAddress;
    const pickupTime = body.pickupTime !== undefined ? body.pickupTime : existing?.pickupTime;

    if (
        !isNonEmptyString(foodName) ||
        !isNonEmptyString(category) ||
        quantity === undefined ||
        quantity === null ||
        quantity === "" ||
        !isNonEmptyString(unit) ||
        !preparedAt ||
        !expiresAt ||
        !isNonEmptyString(pickupAddress) ||
        !isNonEmptyString(pickupTime)
    ) {
        return { error: "Please provide all required donation details" };
    }

    if (!ALLOWED_CATEGORIES.includes(category)) {
        return {
            error: `Invalid category. Allowed values: ${ALLOWED_CATEGORIES.join(", ")}`
        };
    }

    if (!ALLOWED_UNITS.includes(unit)) {
        return {
            error: `Invalid unit. Allowed values: ${ALLOWED_UNITS.join(", ")}`
        };
    }

    const numericQuantity = Number(quantity);

    if (!Number.isFinite(numericQuantity) || numericQuantity < 1) {
        return { error: "Quantity must be at least 1" };
    }

    const preparationDate = new Date(preparedAt);
    const expiryDate = new Date(expiresAt);

    if (Number.isNaN(preparationDate.getTime())) {
        return { error: "Invalid preparation date" };
    }

    if (Number.isNaN(expiryDate.getTime())) {
        return { error: "Invalid expiry date" };
    }

    const now = new Date();

    if (preparationDate > now) {
        return { error: "Preparation date cannot be in the future" };
    }

    if (expiryDate <= now) {
        return { error: "Expiry date must be in the future" };
    }

    if (expiryDate <= preparationDate) {
        return { error: "Expiry date must be after preparation date" };
    }

    if (description !== undefined && typeof description !== "string") {
        return { error: "Description must be text" };
    }

    const storageInstructions =
        body.storageInstructions !== undefined
            ? body.storageInstructions
            : existing?.storageInstructions ?? "";

    const specialInstructions =
        body.specialInstructions !== undefined
            ? body.specialInstructions
            : existing?.specialInstructions ?? "";

    if (
        typeof storageInstructions !== "string" ||
        typeof specialInstructions !== "string"
    ) {
        return { error: "Storage and special instructions must be text" };
    }

    const imageCheck = validateImageUrl(body.imageUrl);

    if (!imageCheck.valid) {
        return { error: imageCheck.message };
    }

    const allergens =
        body.allergens !== undefined
            ? normalizeAllergens(body.allergens)
            : existing?.allergens ?? [];

    return {
        data: {
            foodName: foodName.trim(),
            category,
            description: (description || "").trim(),
            quantity: numericQuantity,
            unit,
            preparedAt: preparationDate,
            expiresAt: expiryDate,
            pickupAddress: pickupAddress.trim(),
            pickupTime: pickupTime.trim(),
            allergens,
            storageInstructions: storageInstructions.trim(),
            specialInstructions: specialInstructions.trim(),
            imageUrl:
                imageCheck.value !== undefined
                    ? imageCheck.value
                    : existing?.imageUrl ?? ""
        }
    };
};

// 1. CREATE DONATION (RESTAURANT)
const createDonation = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "User authentication required"
            });
        }

        const { error, data } = validateDonationInput(req.body || {});

        if (error) {
            return res.status(400).json({
                success: false,
                message: error
            });
        }

        const donation = await Donation.create({
            restaurant: req.user.id,
            ...data
        });

        return res.status(201).json({
            success: true,
            message: "Food donation created successfully",
            donation
        });
    } catch (error) {
        console.error("Create donation error:", error.message);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to create food donation"
        });
    }
};

// 2. GET RESTAURANT'S OWN DONATIONS
const getMyDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            restaurant: req.user.id
        })
            .select("-imageUrl")
            .populate("acceptedBy", "name email phone address")
            .populate("assignedVolunteer", "name phone neighborhood travelMode")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: donations.length,
            donations
        });
    } catch (error) {
        console.error("Get my donations error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your donations"
        });
    }
};

// 3. GET AVAILABLE DONATIONS (NGO)
const getAvailableDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            status: "Available",
            expiresAt: { $gt: new Date() }
        })
            .populate("restaurant", "name address phone businessType")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: donations.length,
            donations
        });
    } catch (error) {
        console.error("Get available donations error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch available donations"
        });
    }
};

// 4. GET NGO'S ACCEPTED/IN-DELIVERY/DELIVERED DONATIONS
const getAcceptedDonations = async (req, res) => {
    try {
        const donations = await Donation.find({
            acceptedBy: req.user.id,
            status: { $in: ["Accepted", "Assigned", "Collected", "Delivered"] }
        })
            .populate("restaurant", "name address phone businessType contactPerson")
            .populate("assignedVolunteer", "name phone neighborhood travelMode")
            .sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            count: donations.length,
            donations
        });
    } catch (error) {
        console.error("Get accepted donations error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch accepted donations"
        });
    }
};

// 5. GET SINGLE DONATION DETAILS
const getDonationById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const donation = await Donation.findById(id)
            .populate("restaurant", "name address phone businessType contactPerson")
            .populate("acceptedBy", "name address phone contactPerson")
            .populate("assignedVolunteer", "name phone neighborhood travelMode");

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found"
            });
        }

        if (req.user.role === "restaurant") {
            if (donation.restaurant?._id?.toString() !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. You can only view your own donations."
                });
            }
        } else if (req.user.role === "ngo") {
            const isAvailable =
                donation.status === "Available" &&
                donation.expiresAt > new Date();

            const isAcceptedByThisNgo =
                donation.acceptedBy?._id?.toString() === req.user.id;

            if (!isAvailable && !isAcceptedByThisNgo) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. This donation is no longer available to your organisation."
                });
            }
        } else if (req.user.role === "volunteer") {
            const isAssignedToVolunteer =
                donation.assignedVolunteer?._id?.toString() === req.user.id;

            if (!isAssignedToVolunteer) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. You can only view delivery tasks assigned to you."
                });
            }
        } else {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        return res.status(200).json({
            success: true,
            donation
        });
    } catch (error) {
        console.error("Get donation by ID error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch donation details"
        });
    }
};

// 6. UPDATE DONATION (OWNING RESTAURANT ONLY)
const updateDonation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const donation = await Donation.findById(id);

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found"
            });
        }

        if (donation.restaurant.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You can only edit your own donations."
            });
        }

        if (donation.status !== "Available") {
            return res.status(409).json({
                success: false,
                message: `Cannot edit a donation with status '${donation.status}'. Only Available donations can be edited.`
            });
        }

        if (donation.expiresAt <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Cannot edit an expired donation."
            });
        }

        const { error, data } = validateDonationInput(req.body || {}, donation);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error
            });
        }

        Object.assign(donation, data);
        await donation.save();

        return res.status(200).json({
            success: true,
            message: "Donation updated successfully",
            donation
        });
    } catch (error) {
        console.error("Update donation error:", error.message);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to update donation"
        });
    }
};

// 7. ACCEPT DONATION (NGO)
const acceptDonation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const now = new Date();

        const donation = await Donation.findOneAndUpdate(
            {
                _id: id,
                status: "Available",
                expiresAt: { $gt: now }
            },
            {
                $set: {
                    status: "Accepted",
                    acceptedBy: req.user.id,
                    acceptedAt: now
                }
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("restaurant", "name address phone businessType contactPerson")
            .populate("acceptedBy", "name address phone contactPerson");

        if (!donation) {
            const existing = await Donation.findById(id).select("status expiresAt");

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Donation not found"
                });
            }

            if (existing.status !== "Available") {
                return res.status(409).json({
                    success: false,
                    message: "This donation has already been accepted, collected, or cancelled."
                });
            }

            return res.status(400).json({
                success: false,
                message: "This donation has already expired."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Donation accepted successfully",
            donation
        });
    } catch (error) {
        console.error("Accept donation error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to accept donation"
        });
    }
};

// 8. CANCEL DONATION (RESTAURANT)
const cancelDonation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const donation = await Donation.findById(id);

        if (!donation) {
            return res.status(404).json({
                success: false,
                message: "Donation not found"
            });
        }

        if (donation.restaurant.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You can only cancel your own donations."
            });
        }

        if (donation.status !== "Available") {
            return res.status(409).json({
                success: false,
                message: `Cannot cancel a donation with status '${donation.status}'. Only Available donations can be cancelled.`
            });
        }

        if (donation.expiresAt <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Cannot cancel an expired donation."
            });
        }

        donation.status = "Cancelled";
        await donation.save();

        return res.status(200).json({
            success: true,
            message: "Donation cancelled successfully",
            donation
        });
    } catch (error) {
        console.error("Cancel donation error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to cancel donation"
        });
    }
};

// 9. MARK DONATION COLLECTED (NGO)
const collectDonation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const now = new Date();

        const donation = await Donation.findOneAndUpdate(
            {
                _id: id,
                acceptedBy: req.user.id,
                status: "Accepted",
                expiresAt: { $gt: now }
            },
            {
                $set: {
                    status: "Collected",
                    collectedAt: now
                }
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("restaurant", "name address phone businessType contactPerson")
            .populate("acceptedBy", "name address phone contactPerson");

        if (!donation) {
            const existing = await Donation.findById(id).select("status acceptedBy expiresAt");

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Donation not found"
                });
            }

            if (!existing.acceptedBy || existing.acceptedBy.toString() !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. Only the accepting NGO can mark this donation as collected."
                });
            }

            if (existing.status !== "Accepted") {
                return res.status(409).json({
                    success: false,
                    message: `Cannot mark a donation with status '${existing.status}' as collected.`
                });
            }

            return res.status(400).json({
                success: false,
                message: "This donation has already expired."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Donation marked as collected",
            donation
        });
    } catch (error) {
        console.error("Collect donation error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to mark donation as collected"
        });
    }
};

// 10. GET AVAILABLE DELIVERY TASKS (VOLUNTEER)
const getAvailableVolunteerTasks = async (req, res) => {
    try {
        const tasks = await Donation.find({
            status: "Accepted",
            assignedVolunteer: null,
            expiresAt: { $gt: new Date() }
        })
            .populate("restaurant", "name phone address")
            .populate("acceptedBy", "name phone address")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });
    } catch (error) {
        console.error("Available volunteer tasks error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch available delivery tasks"
        });
    }
};

// 11. VOLUNTEER ACCEPTS DELIVERY TASK
const acceptVolunteerTask = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const now = new Date();

        const task = await Donation.findOneAndUpdate(
            {
                _id: req.params.id,
                status: "Accepted",
                assignedVolunteer: null,
                expiresAt: { $gt: now }
            },
            {
                $set: {
                    status: "Assigned",
                    assignedVolunteer: req.user.id,
                    assignedAt: now
                }
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("restaurant", "name phone address")
            .populate("acceptedBy", "name phone address")
            .populate("assignedVolunteer", "name phone neighborhood travelMode");

        if (!task) {
            const existing = await Donation.findById(req.params.id).select(
                "status assignedVolunteer expiresAt"
            );

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Donation not found"
                });
            }

            if (
                existing.status === "Accepted" &&
                !existing.assignedVolunteer &&
                existing.expiresAt <= now
            ) {
                return res.status(400).json({
                    success: false,
                    message: "This donation has already expired."
                });
            }

            return res.status(409).json({
                success: false,
                message: "This task is no longer available. Please refresh."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Delivery task accepted successfully",
            task
        });
    } catch (error) {
        console.error("Accept volunteer task error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to accept delivery task"
        });
    }
};

// 12. GET VOLUNTEER'S OWN TASKS
const getMyVolunteerTasks = async (req, res) => {
    try {
        const tasks = await Donation.find({
            assignedVolunteer: req.user.id
        })
            .populate("restaurant", "name phone address")
            .populate("acceptedBy", "name phone address")
            .sort({ assignedAt: -1 });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });
    } catch (error) {
        console.error("My volunteer tasks error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your delivery tasks"
        });
    }
};

// 13. CONFIRM FOOD PICKUP (VOLUNTEER)
const pickupDonation = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const now = new Date();

        const task = await Donation.findOneAndUpdate(
            {
                _id: req.params.id,
                assignedVolunteer: req.user.id,
                status: "Assigned",
                expiresAt: { $gt: now }
            },
            {
                $set: {
                    status: "Collected",
                    pickedUpAt: now,
                    collectedAt: now
                }
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("restaurant", "name phone address")
            .populate("acceptedBy", "name phone address")
            .populate("assignedVolunteer", "name phone neighborhood travelMode");

        if (!task) {
            const existing = await Donation.findById(req.params.id).select(
                "status assignedVolunteer expiresAt"
            );

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Donation not found"
                });
            }

            if (!existing.assignedVolunteer || existing.assignedVolunteer.toString() !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. This task is not assigned to you."
                });
            }

            if (existing.status !== "Assigned") {
                return res.status(409).json({
                    success: false,
                    message: `Cannot confirm pickup for a task with status '${existing.status}'.`
                });
            }

            return res.status(400).json({
                success: false,
                message: "This donation has already expired and can no longer be picked up."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food pickup confirmed successfully",
            task
        });
    } catch (error) {
        console.error("Pickup donation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to confirm food pickup"
        });
    }
};

// 14. CONFIRM FOOD DELIVERY (VOLUNTEER)
const deliverDonation = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid donation ID"
            });
        }

        const task = await Donation.findOneAndUpdate(
            {
                _id: req.params.id,
                assignedVolunteer: req.user.id,
                status: "Collected"
            },
            {
                $set: {
                    status: "Delivered",
                    deliveredAt: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("restaurant", "name phone address")
            .populate("acceptedBy", "name phone address")
            .populate("assignedVolunteer", "name phone");

        if (!task) {
            return res.status(409).json({
                success: false,
                message: "Task not found, not assigned to you, or pickup must be completed first"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food delivered successfully",
            task
        });
    } catch (error) {
        console.error("Deliver donation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to confirm food delivery"
        });
    }
};

module.exports = {
    createDonation,
    getAvailableDonations,
    getMyDonations,
    getAcceptedDonations,
    getDonationById,
    updateDonation,
    acceptDonation,
    cancelDonation,
    collectDonation,
    getAvailableVolunteerTasks,
    acceptVolunteerTask,
    getMyVolunteerTasks,
    pickupDonation,
    deliverDonation
};
