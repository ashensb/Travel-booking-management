import React from 'react'

function Admin(props) 
{const {_id,name,gmail,phoneNumber}= props.admin;
  return (
    <div>
      <h1>Admins Display</h1>
      <br></br>
      <h1>ID:{_id}</h1>
      <h1>NAME:{name}</h1>
      <h1>Phone:{phoneNumber}</h1>
      <h1>Gmail:{gmail}</h1>
      <button>Deactivate</button>
      <button>Delete</button>

    </div>
  )
}

export default Admin
