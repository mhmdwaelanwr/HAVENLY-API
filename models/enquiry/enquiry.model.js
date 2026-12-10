const { Schema, model } = require("mongoose");

const statuses = ["pending", "read", "resolved"];
const enquirySchema = new Schema({
  property: { type: Schema.Types.ObjectId, ref: "Property", required: true },
  propertyTitle: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { type: String, required: true, trim: true, maxlength: 40 },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  status: { type: String, enum: statuses, default: "pending", required: true },
}, { timestamps: true });

enquirySchema.index({ owner: 1, createdAt: -1, _id: -1 });
enquirySchema.index({ createdAt: -1, _id: -1 });
enquirySchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = String(ret._id);
    ret.propertyId = String(ret.property);
    delete ret._id;
    delete ret.__v;
    delete ret.property;
    return ret;
  },
});

module.exports = { Enquiry: model("Enquiry", enquirySchema), statuses };
