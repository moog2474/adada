import OrganzationService from '../../services/api/organization'
import BudgetService from "../../services/api/budget";

class Welcome extends React.Component {

     ComponentDidMount() {
         OrganzationService.stat({}).then(res => {
             sdfsdfdsf
         })
     }

     onClick = (year) => {
         console.log("aaa")
         BudgetService.budgetDetail(year).then(res => {
             console.log(res);
         })
     }

    render() {
         let Profile = <Proflie click={this.onClick} user={this.state.profile} />
        return <h1>Hello, {this.props.name}</h1>;
    }
}