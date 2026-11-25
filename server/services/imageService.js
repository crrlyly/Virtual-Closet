import cloudinary from "../config/cloudinary.js";


export async function uploadImage(base64Image) {
    const result = await cloudinary.uploader.upload(
        base64Image,
        {
            folder: "virtual-closet",
            resource_type: "image"
        }
    );

    return {
        imageUrl: result.secure_url,
        imagePublicId: result.public_id
    };
}