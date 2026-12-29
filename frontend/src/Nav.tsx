import { Link, useLocation } from 'react-router-dom';

export default function Nav() {
  useLocation(); // re-render on page change so the links stay current
  const loggedIn = localStorage.getItem('token') !== null;

  function logOut() {
    localStorage.removeItem('token');
    window.location.assign('/');
  }

  return (
    <nav className="mb-6 flex justify-between text-[#2542d0]">
      <Link to="/">Explore</Link>
      <Link to="/bookings">My bookings</Link>
      <Link to="/owner">My business</Link>
      {loggedIn ? <button onClick={logOut}>Log out</button> : <Link to="/signup">Sign up</Link>}
    </nav>
  );
}
