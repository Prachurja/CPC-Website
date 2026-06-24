import jwt from "jsonwebtoken";

const generateToken = (userId, temporary) => {
  return jwt.sign(
    {
      userId
    },
    process.env.JWT_SECRET,
    {
      expiresIn: temporary ? "1h" : "30d",
    }
  );
};

export default generateToken;