import User from "../models/User.js";

export const updateAdvisorProfile = async (req, res, next) => {
  try {
    const advisorId = req.user.id;
    const updates = req.body;
    // only advisors allowed - middleware should enforce
    const advisor = await User.findByIdAndUpdate(advisorId, updates, { new: true });
    res.json({ success: true, advisor });
  } catch (err) {
    next(err);
  }
};

export const getAdvisors = async (req, res, next) => {
  try {
    const { expertise } = req.query;
    const filter = { role: "advisor" };
    if (expertise) filter.expertise = { $regex: expertise, $options: "i" };
    const advisors = await User.find(filter).select("-password");
    res.json({ success: true, data: advisors });
  } catch (err) {
    next(err);
  }
};

export const getAdvisorById = async (req, res, next) => {
  try {
    const advisor = await User.findById(req.params.id).select("-password");
    if (!advisor) return res.status(404).json({ success: false, error: "Advisor not found" });
    res.json({ success: true, data: advisor });
  } catch (err) {
    next(err);
  }
};
