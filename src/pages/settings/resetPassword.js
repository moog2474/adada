import React, {useContext} from 'react';
import {Link} from 'react-router-dom';
import img from '../../assets/imgs/logo.png';
import styled from 'styled-components';
import Form, {ButtonItem, Item, Label, ButtonOptions} from 'devextreme-react/form';
import {RequiredRule} from "devextreme-react/validator";


const Logo = styled.div`
    height: 300px;   
    width: 200px;
    background-image: url(${img});
    background-size: contain;
    background-repeat: no-repeat;
    margin: 1rem auto;
  
`


export default function ForgetPasswordComponent(){
    return(
       <div style={{position: 'relative'}} >
           <div style={{position:'absolute', height:'70%', background:'white', width:'40%', top: '20%', left: '30%', textAlign: 'center',borderRadius: '20px',boxShadow:'5px 10px #888888'}}>
               <div>
                        <Logo/>
               </div>
               <div>
                   {/*<span style={{backgroundColor:'#DFEBFF',fontSize:'30px',}}>*/}
                   {/*    Нууц үг сэргээх хүсэлт илгээх имэйл хаягаа бичнэ үү*/}
                   {/*</span>*/}
               </div>
           </div>
           <div style={{backgroundColor: '#1D6DC7', height: '300px',}}>
           </div>
           <div style={{backgroundColor: '#f2f2f2', height: '500px'}}>

           </div>
       </div>


    );


}
