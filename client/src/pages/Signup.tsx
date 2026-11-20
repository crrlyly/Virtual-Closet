import SignupCard from "../components/signup/SignupCard";

const Signup = () => {
  return (
    <div
      className={`w-full h-dvh bg-(--primary) flex items-center justify-center p-5`}
    >
      <SignupCard></SignupCard>
    </div>
  );
};

export default Signup;
