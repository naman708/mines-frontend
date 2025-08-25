import React, { useState } from "react";

function App() {
  const [gameId, setGameId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [profit, setProfit] = useState<number>(0); // ✅ Current game profit
  const [todayProfit, setTodayProfit] = useState<number>(0); // ✅ Owner profit
  const [click, setClick] = useState(0);
  const [numMines, setNumMines] = useState(1);
  const [amount, setAmount] = useState(100);

  const [grid, setGrid] = useState<(null | "safe" | "mine")[][]>(
    Array.from({ length: 5 }, () => Array(5).fill(null))
  );

  // 🎮 Start game
  const startGame = async () => {
    try {
      const res = await fetch("http://localhost:5000/mine/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ numMines, amount })
      });
      const data = await res.json();
      console.log("🚀 ~ startGame ~ data:", data);

      if (data?.roundDetails?.roundId) {
        setGameId(data.roundDetails.roundId);
        setMessage("Game Started! Place your bets");
        setProfit(0); // reset user profit
        setClick(0);
        setGrid(Array.from({ length: 5 }, () => Array(5).fill(null)));
      } else {
        setMessage(data.message || "Error starting game");
      }
    } catch (err) {
      setMessage("Error connecting to backend");
    }
  };

  // 💣 Handle mine click
 // 💣 Handle mine click
// 💣 Handle mine click
const handleClickMine = async (i: number, j: number) => {
  if (!gameId) {
    setMessage("Start a game first!");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/unlock/mine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameId,
        numMines,
        // ✅ First click → send bet amount
        // ✅ Next clicks → send current profit instead of static amount
        amount,
        i,
        j
      })
    });

    const data = await res.json();
    console.log("🚀 ~ handleClickMine ~ data:", data);

    if (data?.roundDetails?.isMine) {
      setMessage("💥 You hit a mine! Game Over");
      const newGrid = [...grid];
      newGrid[i][j] = "mine";
      setGrid(newGrid);

      setProfit(0); // ❌ user loses bet
      setTodayProfit(data?.roundDetails?.todayprofit ?? todayProfit);
    } else {
      // ✅ Safe click → update profit from backend
      setClick(data?.roundDetails?.click ?? click);
      // setAmount(data?.roundDetails?.currentUserProfit ?? profit)
      setProfit(data?.roundDetails?.currentUserProfit ?? profit);
      setTodayProfit(data?.roundDetails?.todayprofit ?? todayProfit);

      setMessage(`✅ Safe! Your Profit: ${data?.roundDetails?.currentUserProfit}`);
      const newGrid = [...grid];
      newGrid[i][j] = "safe";
      setGrid(newGrid);
    }
  } catch (err) {
    setMessage("Error connecting to backend");
  }
};


  return (
    <div style={styles.container}>
      <h1>Mines Game</h1>

      {/* 🔹 Input fields */}
      <div style={{ marginBottom: "15px" }}>
        <label>
          Number of Mines:{" "}
          <input
            type="number"
            min={1}
            max={24}
            value={numMines}
            onChange={(e) => setNumMines(Number(e.target.value))}
            style={styles.input}
          />
        </label>
        <br />
        <label>
          Bet Amount:{" "}
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            style={styles.input}
          />
        </label>
      </div>

      <button style={styles.button} onClick={startGame}>
        Start Game
      </button>

      <div style={{ margin: "20px 0" }}>{message}</div>

      {/* 5x5 Grid */}
      <div style={styles.grid}>
        {grid.map((row, i) =>
          row.map((cell, j) => (
            <button
              key={`${i}-${j}`}
              style={{
                ...styles.mineButton,
                backgroundColor:
                  cell === "safe"
                    ? "lightgreen"
                    : cell === "mine"
                    ? "tomato"
                    : "white"
              }}
              onClick={() => handleClickMine(i, j)}
              disabled={cell !== null}
            >
              {i},{j}
            </button>
          ))
        )}
      </div>

      {/* Stats */}
      <div style={{ marginTop: "20px" }}>
        <p>Clicks: {click}</p>
        <p>💰 Your Current Profit: {Number(profit || 0).toFixed(2)}</p>
        <p>🔥 Today’s Owner Profit: {Number(todayProfit || 0).toFixed(2)}</p>
      </div>
    </div>
  );
}

// 🎨 Styles
const styles = {
  container: {
    textAlign: "center",
    padding: "20px",
    fontFamily: "Arial, sans-serif"
  } as React.CSSProperties,
  button: {
    padding: "10px 20px",
    fontSize: "16px",
    cursor: "pointer",
    margin: "10px"
  } as React.CSSProperties,
  input: {
    padding: "5px",
    margin: "5px",
    fontSize: "14px",
    width: "100px"
  } as React.CSSProperties,
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, 60px)",
    gap: "10px",
    justifyContent: "center",
    marginTop: "20px"
  } as React.CSSProperties,
  mineButton: {
    width: "60px",
    height: "60px",
    fontSize: "14px",
    cursor: "pointer",
    border: "1px solid #333",
    borderRadius: "8px"
  } as React.CSSProperties
};

export default App;
