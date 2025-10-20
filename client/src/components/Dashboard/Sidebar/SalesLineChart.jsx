import { useEffect, useState } from "react";
import { Chart } from "react-google-charts";
import LoadingSpinner from "../../Shared/LoadingSpinner";

const options = {
  title: "Sales Over Time",
  curveType: "function",
  legend: { position: "bottom" },
  series: [{ color: "#F43F5E" }],
};
// eslint-disable-next-line react/prop-types
const SalesLineChart = ({ data }) => {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  // if (loading) return <LoadingSpinner />;

  return (
    <>
      {loading ? (
        <LoadingSpinner smallHeight />
      ) : // eslint-disable-next-line react/prop-types
      data.length > 1 ? (
        <Chart
          chartType="LineChart"
          width="100%"
          data={data}
          options={options}
        />
      ) : (
        <>
          {" "}
          <LoadingSpinner smallHeight />{" "}
          <p className="m-auto text-red-300">Not enough data to see here</p>
        </>
      )}
    </>
  );
};

export default SalesLineChart;
