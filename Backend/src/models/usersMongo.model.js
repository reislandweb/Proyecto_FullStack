const Favorite = require('./favorite.model');

const deleteFavoritesByUserId = async (users_id) => {
  if (!users_id) {
    return { deletedCount: 0 };
  }

  return Favorite.deleteMany({
    users_id: { $in: [Number(users_id), String(users_id)] },
  });
};

module.exports = {
  deleteFavoritesByUserId,
};