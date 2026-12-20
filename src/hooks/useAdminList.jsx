import { useCallback, useEffect, useState } from "react";
import adminApi from "../utils/adminApi";

// Loads one admin list. `pick` takes the rows out of the response body
const useAdminList = (path, pick = (body) => body) => {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");

  const reload = useCallback(async () => {
    try {
      const response = await adminApi.get(path);
      setRows(pick(response.data));
      setStatus("ready");
    } catch (error) {
      console.error(`Error fetching ${path}:`, error);
      setStatus("error");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { rows, status, reload };
};

export default useAdminList;
