import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import cloudinary from "../lib/cloudinary.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id; // current logged-in user

    const filteredUsers = await User.find({
      _id: { $ne: loggedInUserId }, // exclude logged-in user
    }).select("-password"); // hide password

    res.status(200).json(filteredUsers); // send users list
  } catch (error) {
    console.log("Error in getUsersForSidebar", error.message); // log error
    res.status(500).json({ message: "Internal server error" }); // error response
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params; // other user id
    const myId = req.user._id; // logged-in user id

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId }, // I sent to him
        { senderId: userToChatId, receiverId: myId }, // he sent to me
      ],
    });

    res.status(200).json(messages); // send chat messages
  } catch (error) {
    console.log("Error in getMessages controller", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body; // message data
    const { id: receiverId } = req.params; // receiver user
    const senderId = req.user._id; // sender user

    let imageUrl;

    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image); // upload image
      imageUrl = uploadResponse.secure_url; // save image URL
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    });

    await newMessage.save(); // save message in DB

    res.status(201).json(newMessage); // send saved message
  } catch (error) {
    console.log("Error in sendMessage controller", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
