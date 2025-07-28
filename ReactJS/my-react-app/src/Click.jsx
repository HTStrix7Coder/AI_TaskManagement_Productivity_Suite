import React, { useState } from "react";
// const [state, setState] = useState(initialState)
function Click() {
  const [count, setCount] = useState(0);
  const [age, setAge] = useState(28);
  const [name, Setname] = useState("Harinderan");
  return (
    <div>
      <p>You clicked {count} times</p>
      <button onClick={() => setCount(count + 1)}>Click me</button>
    </div>
  );
}
export default Click;
