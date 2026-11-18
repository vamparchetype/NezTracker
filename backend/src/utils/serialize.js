// Bentuk user yang aman dikirim ke client (tanpa password_hash)
export const publicUser = (u) => ({
  id: u.id,
  nim: u.nim,
  name: u.name,
  email: u.email,
  role: u.role,
  avatarUrl: u.avatarUrl,
  createdAt: u.createdAt,
  // Status metode masuk; hash password & id Google sendiri tidak pernah dikirim
  hasPassword: !!u.passwordHash,
  googleLinked: !!u.googleId,
});

export const userSelect = {
  id: true,
  nim: true,
  name: true,
  email: true,
  role: true,
  avatarUrl: true,
  createdAt: true,
};
