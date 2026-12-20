import { useEffect, useState } from "react";
import { getToken } from "../config";

const useFetchData = (url) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });

        const result = await res.json();

        if (!res.ok) {
          throw new Error(`Resul.message +🤢 ${res.status}`);
        }

        setData(result.data);
        setLoading(false);
      } catch (err) {
        setLoading(false);
        setError(err.message);
      }
    };

    fetchData();
  }, [url, version]);

  const refetch = () => setVersion((v) => v + 1);

  return {
    data,
    loading,
    error,
    refetch,
  };
};

export default useFetchData;
