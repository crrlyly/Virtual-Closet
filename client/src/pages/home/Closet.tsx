import NavBar from "../../components/nav/NavBar";
import Welcome from "../../components/closet/Welcome";
import TheCloset from "../../components/closet/TheCloset";
const Closet = () => {
  return (
    <div className={`w-full h-auto bg-pink-200`}>
      <NavBar></NavBar>
      <Welcome></Welcome>
      <TheCloset></TheCloset>
    </div>
  );
};

export default Closet;