const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    purpose: {
      type: String,
      enum: ["buy", "rent"],
      required: true,
    },

    type: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    bedrooms: {
      type: Number,
      default: 0,
      min: 0,
    },

    bathrooms: {
      type: Number,
      default: 0,
      min: 0,
    },

    area: {
      type: Number,
      required: true,
      min: 0,
    },

    image: {
      type: String,
      default: "",
    },

    images: {
      type: [String],
      default: [],
    },

    imageAssets: [{ _id: false, image_url: String, image_id: String }],
    deletionPending: { type: Boolean, default: false },

    description: {
      type: String,
      default: "",
    },

    amenities: {
      type: [String],
      default: [],
    },

    agent: {
      name: String,
      role: String,
      phone: String,
      email: String,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["Published", "Draft"],
      default: "Draft",
      required: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

propertySchema.index({ status: 1, createdAt: -1, _id: -1 });
propertySchema.index({ owner: 1, createdAt: -1, _id: -1 });
propertySchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = String(ret._id);
    delete ret.__v;
    return ret;
  },
});

const Property = mongoose.model("Property", propertySchema);

module.exports = Property;
