const STYLE_ELEMENT_ID = "cyf-leaderboard-dom-styles";

const stylesheet = `
.cyf-leaderboard-input {
  position: fixed;
  z-index: 1000;
  box-sizing: border-box;
  padding: 6px 12px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.82);
  color: #fff;
  outline: none;
  text-align: center;
}

.cyf-leaderboard-button-bar {
  position: fixed;
  z-index: 1001;
  display: flex;
  justify-content: center;
  align-items: stretch;
}

.cyf-leaderboard-button {
  min-width: 112px;
  padding: 4px 18px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 5px;
  background: rgba(0, 0, 0, 0.78);
  color: #fff;
  font: inherit;
  cursor: pointer;
}

.cyf-leaderboard-button:hover,
.cyf-leaderboard-button:focus {
  background: rgba(70, 70, 70, 0.92);
}

.cyf-leaderboard-button:active {
  transform: translateY(1px);
}
`;

export const installLeaderboardDomStyles = (): void => {
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const style = document.createElement("style");
  style.id = STYLE_ELEMENT_ID;
  style.textContent = stylesheet;
  document.head.appendChild(style);
};
