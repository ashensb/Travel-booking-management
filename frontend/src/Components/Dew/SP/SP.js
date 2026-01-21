import React from 'react'

function ServiceProvider(props) 
{const {_id,name,gmail,phoneNumber,serviceType,location}= props.user;
  return (
    <div>
      <h1>Customers Display</h1>
      <br></br>
      <h1>ID:{_id}</h1>
      <h1>NAME:{name}</h1>
      <h1>Phone:{phoneNumber}</h1>
      <h1>Gmail:{gmail}</h1>
      <h1>ServiceType:{serviceType}</h1>
      <h1>Location:{location}</h1>
      <button>Deactivate</button>
      <button>Delete</button>

    </div>
  )
}

export default ServiceProvider
