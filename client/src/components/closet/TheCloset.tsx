const TheCloset = () => {
  return (
    <div className={`w-full h-auto bg-green-200`}>
      <div>
        <span>The Closet</span>
        <span>2 pieces, sorted by the AI.</span>
        <div>
            <button>All</button>
        </div>
      </div>
      {/* TODO grid with max 4 for phones. needs pagination */}
      <div>
        {/* TODO cards */}
      </div>
    </div>
  );
};

export default TheCloset;