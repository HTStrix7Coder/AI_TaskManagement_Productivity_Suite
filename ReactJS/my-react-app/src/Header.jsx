function Header() {
  const style = {color:"blue",fontSize: "20px"};
  return (
    <header>
      <h1>My React App</h1>
      <nav>
        <u1>
            <li style={style}><a href="#">Home</a></li>
            <li style={style}><a href="#">About</a></li>
            <li style={style}><a href="#">Services</a></li>
            <li style={style}><a href="#">Contact</a></li>
        </u1>
      </nav> 
    </header>
  );
}
export default Header;