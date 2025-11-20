import React from 'react';
import {Link} from 'react-router-dom';

import Form, {
    ButtonItem,
    Label,
    EmailRule,
    ButtonOptions,
    Item,
    RequiredRule,
} from 'devextreme-react/form';
import notify from "devextreme/ui/notify";
import {LoadIndicator} from 'devextreme-react/load-indicator';

import img from '../assets/imgs/logo.png';
import useForm from './../hooks/useForm';
import styled from 'styled-components';

import AuthService from "../services/api/auth";

let LoginContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: #eeeeee;
`;

let LoginForm = styled.div`
  width: 330px;
  margin: auto auto;
  padding: 40px;
  flex-grow: 0;
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .12), 0 1px 2px rgba(0, 0, 0, .24);
  border-radius: 4px;

`;

const Logo = styled.div`
  height: 100px;
  width: 200px;
  background-image: url(${img});
  background-repeat: no-repeat;
  background-size: contain;
  margin: 0 auto;
`;

const SignInTemplate = () => {
    const loading = false;
    return (
        <div>
            <span className="dx-button-text">
                {loading ? <LoadIndicator width="24px" height="24px" visible={true}/> : <span>Илгээх</span>}
            </span>
        </div>
    )
}
export default function Login() {
    const {values, setValues} = useForm({});

    const onSubmit = async (e) => {
        // console.log(values);

        AuthService.forget(values).then(res => {
            window.location.href = "/login";
            notify("Ажмилттай илгээдлээ");
        }).catch(e => {
            notify("Алдаа гарлаа", "warning")
        })
    }

    return (
        <LoginContainer>
            <LoginForm>
                <Form formData={values}>
                    <Item>
                        <Logo/>
                    </Item>
                    <Item
                        dataField="email"
                        editorType="dxTextBox"
                        editorOptions={{stylingMode: 'filled', placeholder: 'И-Мэйл', mode: 'text'}}
                    >
                        <RequiredRule message="И-Мэйл оруулна уу"/>
                        <EmailRule message="И-Мэйл буруу байна" />
                        <Label visible={false}/>
                    </Item>
                    <ButtonItem>
                        <ButtonOptions
                            width="100%"
                            type="default"
                            component={SignInTemplate}
                            useSubmitBehavior={true}
                            onClick={onSubmit}
                        />
                    </ButtonItem>
                    <Item>
                        <div className="link">
                            <Link to="/login">Нэвтрэх</Link>
                        </div>
                    </Item>
                </Form>
            </LoginForm>
        </LoginContainer>
    )
}