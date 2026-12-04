import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { createAdminSchema } from "@/lib/auth/auth_validators";
import { User } from "@/models/User";
import { Shop } from "@/models/Shop";
import { hashPassword } from "@/lib/auth/password";
import { Membership } from "@/models/Membership";
import { ROLES } from "@/lib/auth/roles";
import { ROLE_PERMISSIONS } from "@/lib/auth/permissions";

// admin registration
export async function POST(req: Request) {
    let session: mongoose.ClientSession | undefined;
  try {
    const body = await req.json();
    const parsed = createAdminSchema.safeParse(body);
    console.log("🚀 ~ POST ~ parsed:", parsed);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid data",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { shop, ...adminData } = parsed.data;
    console.log("🚀 ~ POST ~ shop:", shop);
    console.log("🚀 ~ POST ~ adminData:", adminData);

    await connectDB();

    const [existingUser, existingShop] = await Promise.all([
      User.findOne({ email: adminData.email }),
      Shop.findOne({ email: shop.email }),
    ]);
    console.log("🚀 ~ POST ~ existingShop:", existingShop);

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User is already registered.",
        },
        { status: 409 },
      );
    }

    if (existingShop) {
      return NextResponse.json(
        {
          success: false,
          messsage: "Shop is already registered",
        },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(adminData.password);

    session = await mongoose.startSession();

    let userId:mongoose.Types.ObjectId | undefined;
    let shopId:mongoose.Types.ObjectId | undefined;
    let membershipId:mongoose.Types.ObjectId | undefined;

    await session.withTransaction(async ()=>{
        const [createdShop] = await Shop.create([shop],{session});
        const [createdUser] = await User.create([{...adminData,passwordHash}],{session});

        const [membership] = await Membership.create([
            {
                userId:createdUser._id,
                shopId:createdShop._id,
                role: ROLES.ADMIN,
                permissions:ROLE_PERMISSIONS[ROLES.ADMIN],
                joinedAt: new Date()

            }
        ],{session})

        
            userId = createdUser._id; 
            shopId = createdShop._id; 
            membershipId = membership._id; 
    })


    return NextResponse.json(
      {
        success: true,
        message: "Shop and admin registered successfully.",
        data: {
          userId: userId?.toString(),
          shopId: shopId?.toString(),
          membershipId: membershipId?.toString(),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("ADMIN_REGISTRATION_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to Create Admin for the Shop",
      },
      { status: 500 },
    );
  } finally {
    await session?.endSession();
  }
}
