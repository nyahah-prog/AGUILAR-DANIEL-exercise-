import { useState } from 'react';

function Button() {
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    setClicked(true);
    alert('Button clicked!');
  };

  return (
    <div>
      <button type="button" onClick={handleClick}>
        Click meeee plssss
      </button>
      {clicked && <p>Button clicked!</p>}
    </div>
  );
}

export default Button;