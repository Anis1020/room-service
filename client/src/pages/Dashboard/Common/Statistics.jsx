import useRole from "../../../hooks/useRole";
import AdminStatistics from "../Admin/AdminStatistics";
import GuestStatistics from "../Guest/GuestStatistics";
import HostStatistics from "../Host/HostStatistics";

const Statistics = () => {
  const [userRole] = useRole();

  return (
    <>
      {userRole === "admin" && <AdminStatistics />}
      {userRole === "host" && <HostStatistics />}
      {userRole === "guest" && <GuestStatistics />}
    </>
  );
};

export default Statistics;
