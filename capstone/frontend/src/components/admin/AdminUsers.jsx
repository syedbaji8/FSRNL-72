import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsers } from "../../store/adminSlice";
import Avatar from "../Avatar";
import Async from "./Async";

export default function AdminUsers() {
  const dispatch = useDispatch();
  const { data: users, status, error } = useSelector((state) => state.admin.users);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  return (
    <Async status={status} error={error} onRetry={() => dispatch(fetchUsers())}>
      <p className="mb-4 text-sm text-stone-500">{users.length} user(s)</p>
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              {["User", "Email", "Role", "Joined"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar profile={u} className="h-8 w-8" />
                    <span className="font-medium">{u.username}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-stone-600">{u.email}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold capitalize text-brand-700">{u.role}</span>
                </td>
                <td className="px-4 py-3 text-stone-500">{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Async>
  );
}
