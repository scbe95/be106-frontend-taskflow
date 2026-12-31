import { useAuth } from "./AuthContext";

function ProfilePage() {
const { user } = useAuth();

  if (!user) {
    return (
      <main>
        <h1>Profile</h1>
        <p>Loading your profile...</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Profile</h1>
      <p>
        <strong>ID:</strong> {user.id}
      </p>
      <p>
        <strong>Email:</strong> {user.email}
      </p>
    </main>
  );
}

export default ProfilePage;
