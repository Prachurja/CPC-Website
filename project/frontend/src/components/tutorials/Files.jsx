import { useOutletContext } from "react-router-dom";

const Files = () => {
  const { tutorial, mode } = useOutletContext();

  return <div className="flex-1 p-6" />;
};

export default Files;