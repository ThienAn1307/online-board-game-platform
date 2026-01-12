import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem("token");

      // Fetch stats
      const statsRes = await fetch("http://localhost:3000/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const statsData = await statsRes.json();
      setStats(statsData.stats);

      // Fetch users
      const usersRes = await fetch("http://localhost:3000/api/users?limit=50", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const usersData = await usersRes.json();
      setUsers(usersData.users);

      // Fetch settings
      const settingsRes = await fetch(
        "http://localhost:3000/api/admin/settings",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const settingsData = await settingsRes.json();

      // Convert settings array to object
      const settingsObj = {};
      settingsData.settings.forEach((s) => {
        settingsObj[s.key] = JSON.parse(s.value);
      });
      setSettings(settingsObj);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching admin data:", error);
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:3000/api/users/${userId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_active: !currentStatus }),
        }
      );

      if (res.ok) {
        fetchAdminData(); // Refresh data
      }
    } catch (error) {
      console.error("Error toggling user status:", error);
    }
  };

  const toggleGame = async (gameType, currentStatus) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:3000/api/admin/game/${gameType}/toggle`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ enabled: !currentStatus }),
        }
      );

      if (res.ok) {
        fetchAdminData(); // Refresh data
      }
    } catch (error) {
      console.error("Error toggling game:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="p-6">
          <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
          <p className="text-3xl font-bold">{stats?.total_users || 0}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-sm font-medium text-gray-500">Active Users</h3>
          <p className="text-3xl font-bold">{stats?.active_users || 0}</p>
        </Card>
        <Card className="p-6">
          <h3 className="text-sm font-medium text-gray-500">Total Matches</h3>
          <p className="text-3xl font-bold">{stats?.total_scores || 0}</p>
        </Card>
      </div>

      {/* Game Settings */}
      <Card className="p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Game Settings</h2>
        <div className="space-y-3">
          {["gomoku", "chess", "tic-tac-toe", "checkers"].map((game) => {
            const settingKey = `game_${game}_enabled`;
            const isEnabled = settings[settingKey];
            return (
              <div key={game} className="flex items-center justify-between">
                <Label className="capitalize">{game.replace("-", " ")}</Label>
                <Button
                  onClick={() => toggleGame(game, isEnabled)}
                  variant={isEnabled ? "default" : "outline"}
                  size="sm"
                >
                  {isEnabled ? "Enabled" : "Disabled"}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Users List */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Users Management</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Username</th>
                <th className="text-left p-2">Email</th>
                <th className="text-left p-2">Display Name</th>
                <th className="text-left p-2">Role</th>
                <th className="text-left p-2">Status</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{user.username}</td>
                  <td className="p-2">{user.email}</td>
                  <td className="p-2">{user.display_name}</td>
                  <td className="p-2">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        user.is_admin
                          ? "bg-purple-100 text-purple-800"
                          : "bg-gray-100"
                      }`}
                    >
                      {user.is_admin ? "Admin" : "User"}
                    </span>
                  </td>
                  <td className="p-2">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        user.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {user.is_active ? "Active" : "Locked"}
                    </span>
                  </td>
                  <td className="p-2">
                    {!user.is_admin && (
                      <Button
                        onClick={() =>
                          toggleUserStatus(user.id, user.is_active)
                        }
                        variant="outline"
                        size="sm"
                      >
                        {user.is_active ? "Lock" : "Unlock"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
