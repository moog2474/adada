import React from 'react';
import ProposalSlide from "./proposalSlide";
import ProposalService from "../../../services/api/proposal";

class ProposalSlideBudget extends React.Component {
    constructor(props) {
        super(props);


        this.state = {
            opened: true,
            openedStateMode: 'shrink',
            revealMode: 'slide',
            position: 'left',
            budgetHistory: []
        };

        // this.toolbarItems = [{
        //     widget: 'dxButton',
        //     location: 'before',
        //     options: {
        //         icon: 'decreaseindent',
        //         onClick: () => this.hubabau()
        //     }
        // }];

        this.onOpenedStateModeChanged = this.onOpenedStateModeChanged.bind(this);
        this.onOutsideClick = this.onOutsideClick.bind(this);
        this.setupHistory = this.setupHistory.bind(this);
    }

    componentDidMount() {
        // this.setupHistory();
    }

    async setupHistory () {
        const res = await ProposalService.getHistory(this.props.currentProposal);
        //let ac = [];
        let tt = res.data.sort(function(a, b){
            let t = new Date(b.ognoo) - new Date(a.ognoo);
            return t;
        });
        this.setState({
            budgetHistory: tt
        });
    }

   

    onOpenedStateModeChanged({ value }) {
        this.setState({ openedStateMode: value });
    }

    onOutsideClick() {
        this.setState({ opened: false });
    }

    render() {
        //const { opened, } = this.state;

        return (
            <React.Fragment>
                <div >
                    {/*{React.createElement(ProposalSlide, { year: this.props.year })}*/}
                    <ProposalSlide year={this.props.year} selectedData={this.props.selectedData} //allOrgData={this.props.allOrgData}
                                   selectedStatus = {this.props.selectedStatus}/>
                </div>
                {/*<Drawer*/}
                {/*    opened={opened}*/}
                {/*       hideOnOutsideClick={true}*/}
                {/*    height= {1100}>*/}
                {/*    <div id="content" className="dx-theme-background-color">*/}
                {/*    </div>*/}
                {/*</Drawer>*/}
            </React.Fragment>
        );
    }
}

export default ProposalSlideBudget;
