import { logout } from "../../services/authApi";
import { useNavigate } from "react-router-dom";

const NavBar = () => {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      const res = await logout();
      console.log("logout successful with status: ", res.status);
      navigate("/login");
    } catch (error) {
      console.error("failed to logout: ", error);
    }
  }

  return (
    <div>
      <div className={`w-full h-20 bg-pink-200 flex flex-col`}>
        <div
          className={`flex justify-between items-center w-full bg-green-200 p-5`}
        >
          <span className={`text-[1.2rem]`}>Vestiaire</span>
          <div className={`flex items-center ml-5`}>
            <button onClick={() => handleLogout()}>
              <span className="material-symbols-outlined pr-3">logout</span>
            </button>

            <button className={`px-5 py-2 rounded-full bg-blue-200`}>
              Add a piece
            </button>
          </div>
        </div>
      </div>
      <div
        className={`w-full h-auto bg-blue-200 flex items-center justify-around p-3 border border-black/10`}
      >
        <button>
          <a href="" className={`text-[.9rem]`}>
            Closet
          </a>
        </button>
        <button>
          <a href="" className={`text-[.9rem]`}>
            Style Studio
          </a>
        </button>
        <button>
          <a href="" className={`text-[.9rem]`}>
            My photo
          </a>
        </button>
      </div>
    </div>
  );
};

export default NavBar;
