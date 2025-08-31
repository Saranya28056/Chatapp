import React from "react";

const UserList = ({ users, selectedUser, setSelectedUser }) => {
  return (
    <ul>
      {users.map((user) => (
        <li
          key={user.id}
          onClick={() => setSelectedUser(user)}
          className={`user-list ${
            selectedUser?.id === user.id ? "bg-gray-700" : ""
          }`}
        >
          {user.username}
        </li>
      ))}
    </ul>
  );
};

export default UserList;
