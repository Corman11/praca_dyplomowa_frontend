import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';



export default function Page() {


    const {user, isAuthenticated} = useAuth();




      const token = localStorage.getItem('token');
  return (
    <div>
   <h1>Panel adminaa działłłłłaaaaaaa!!!</h1>


    </div>
  );
}