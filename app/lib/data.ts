import connectDB from "@/app/lib/mongodb";
import { Brand } from "@/app/lib/model";
import { User } from "@/app/lib/models";
import Blog from "@/app/lib/models/blog";
import ContactSubmission from "@/app/lib/models/ContactSubmission";
import { isValidObjectId } from "mongoose";

function serialize(obj: any) {
  return JSON.parse(JSON.stringify(obj));
}

export async function getStats() {
  await connectDB();
  const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalBlogs,
    totalBrands,
    totalContactSubmission,
    totalUsers,
    newBlogs,
    newBrands,
    newContactSubmission,
    newUsers,
  ] = await Promise.all([
    Blog.countDocuments(),
    Brand.countDocuments(),
    ContactSubmission.countDocuments(),
    User.countDocuments(),
    Blog.countDocuments({ createdAt: { $gte: last30Days } }),
    Brand.countDocuments({ createdAt: { $gte: last30Days } }),
    ContactSubmission.countDocuments({ createdAt: { $gte: last30Days } }),
    User.countDocuments({ createdAt: { $gte: last30Days } }),
  ]);

  return {
    totalBlogs,
    totalBrands,
    totalContactSubmission,
    totalUsers,
    newBlogs,
    newBrands,
    newContactSubmission,
    newUsers,
  };
}

export async function getBrands({ page = 1, per_page = 10, name = "" }) {
  await connectDB();
  const skip = (page - 1) * per_page;
  const query: any = name ? { name: { $regex: name, $options: "i" } } : {};

  const [brands, total] = await Promise.all([
    Brand.find(query).sort({ createdAt: -1 }).skip(skip).limit(per_page).lean(),
    Brand.countDocuments(query),
  ]);

  return {
    brands: serialize(brands),
    totalPages: Math.ceil(total / per_page),
  };
}

export async function getBrandById(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const brand = await Brand.findById(id).lean();
  return brand ? serialize(brand) : null;
}

export async function getUsers({
  page = 1,
  per_page = 10,
  name = "",
  email = "",
}) {
  await connectDB();
  const skip = (page - 1) * per_page;
  const query: any = {};
  if (name) query.name = { $regex: name, $options: "i" };
  if (email) query.email = { $regex: email, $options: "i" };

  const [users, total] = await Promise.all([
    User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(per_page)
      .lean(),
    User.countDocuments(query),
  ]);

  return {
    users: serialize(users),
    totalPages: Math.ceil(total / per_page),
  };
}

export async function getUserById(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const user = await User.findById(id).select("-password").lean();
  return user ? serialize(user) : null;
}
