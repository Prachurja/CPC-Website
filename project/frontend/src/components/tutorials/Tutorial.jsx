import { useState } from "react";
import { useParams, Outlet } from "react-router-dom";
import api from "@/utils/api";
import Loadable from "@/components/utils/Loadable";

const Tutorial = () => {
  const { tutorialId } = useParams();
  const [tutorial, setTutorial] = useState({});

  const loadData = async () => {
    const res = await api.get(`/tutorials/${tutorialId}`, { skipSuccessToast: true });
    setTutorial(res.data.tutorial);
  };

  return (
    <Loadable loadData={loadData}>
      <Outlet context={{ tutorial, setTutorial }} />
    </Loadable>
  );
};

export default Tutorial;