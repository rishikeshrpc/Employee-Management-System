export const hasPermission = (user, module, action) => {
  if (!user || !user.permissions || !user.permissions[module]) {
    return false;
  }
  return user.permissions[module].includes(action);
};
