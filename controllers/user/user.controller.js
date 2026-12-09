// Compatibility exports for existing consumers.
module.exports = {
  register: require("../auth/register.controller"),
  login: require("../auth/login.controller"),
  getMe: require("./get_profile.controller"),
  updateMe: require("./update_profile.controller"),
};
