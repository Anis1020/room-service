import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { useQuery } from "@tanstack/react-query";
import MyBookings from "../Guest/MyBookings";

const AllBookings = () => {
  const axiosSecure = useAxiosSecure();
  const { data: bookings = [] } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/bookings");
      return data;
    },
  });
  MyBookings;
  return (
    <div className="w-full p-4">
      <div className="overflow-x-auto w-full">
        <table className="min-w-full w-full table-auto border-collapse">
          <thead>
            <tr className="bg-base-200">
              <th className="px-6 py-3 text-left text-sm font-semibold uppercase tracking-wider">
                Guest
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold uppercase tracking-wider">
                Host
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold uppercase tracking-wider">
                Room Title
              </th>
              <th className="px-6 py-3 text-left text-sm font-semibold uppercase tracking-wider">
                Check In
              </th>
              <th className="px-6 py-3 text-right text-sm font-semibold uppercase tracking-wider">
                Price
              </th>
              <th className="px-6 py-3 text-center text-sm font-semibold uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-center text-sm font-semibold uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {bookings.map((booking) => (
              <tr
                key={booking._id}
                className="hover:bg-base-100 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-4">
                    <div className="avatar">
                      <div className="mask mask-squircle w-12 h-12">
                        <img src={booking?.image} alt="Guest" />
                      </div>
                    </div>
                    <div>
                      <div className="font-medium text-sm">
                        {booking.guest?.name}
                      </div>
                      <div className="text-xs opacity-60">
                        {booking.guest?.email}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-4">
                    <div className="avatar">
                      <div className="mask mask-squircle w-12 h-12">
                        <img
                          src={booking.host?.useImage ?? booking?.image}
                          alt="Host"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="font-medium text-sm">
                        {booking.host?.name}
                      </div>
                      <div className="text-xs opacity-60">
                        {booking.host?.email}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 text-sm text-gray-700 whitespace-normal">
                  {booking.title}
                </td>

                <td className="px-6 py-4 text-sm text-gray-700">
                  {booking.checkIn}
                </td>

                <td className="px-6 py-4 text-sm text-right font-medium">
                  ${booking.price}
                </td>

                <td className="px-6 py-4 text-center">
                  {/* <span
                    className={`badge px-3 py-1 rounded-full text-xs ${
                      booking.status === "pending"
                        ? "badge-warning"
                        : booking.status === "approved"
                        ? "badge-success"
                        : "badge-error"
                    }`}
                  >
                    {booking.status}
                  </span> */}
                  Booked
                </td>

                <td className="px-6 py-4 text-center">
                  <button className="btn btn-sm btn-primary">
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllBookings;
