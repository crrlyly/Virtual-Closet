const Welcome = () => {
  return (
    <div
      className={`w-full h-auto bg-pink-200 flex items-center justify-center p-5`}
    >
      <div
        className={`w-full h-auto bg-blue-200 flex flex-col p-5 rounded-3xl`}
      >
        <div>Your Virtual Closet</div>
        <span>Every piece you own, and the right outfit for today.</span>
        <p>
          Photograph a piece once — the AI tags it by category, colour and
          formality. Then tell it where you're going and see the whole look on
          you.
        </p>
        <button className={`self-start`}>Add a piece</button>
        <button className={`self-start`}>Style for me today</button>
        <div className={`flex border-t p-5`}>
          <div className={`w-[33.3333333333%] bg-green-200 border-r`}>
            <div>2</div>
            <div>Pieces</div>
          </div>
          <div className={`w-[33.3333333333%] bg-green-200 border-r`}>
            <div>3</div>
            <div>Colors</div>
          </div>
          <div className={`w-[33.3333333333%] bg-green-200`}>
            <div>2</div>
            <div>Categories</div>
          </div>
        </div>
        <img src="" alt="" />
      </div>
    </div>
  );
};

export default Welcome;
