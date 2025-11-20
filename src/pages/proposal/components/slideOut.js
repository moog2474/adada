import React from 'react';
import Drawer from 'devextreme-react/drawer';
import ProposalHistory from "./proposalHistory";

class SlideOut extends React.Component {
    constructor(props) {
        super(props);


        this.state = {
            opened: true,
            openedStateMode: 'shrink',
            revealMode: 'slide',
            position: 'left',
            // budgetHistory: []
        };

        this.toolbarItems = [{
            widget: 'dxButton',
            location: 'before',
            options: {
                icon: 'decreaseindent',
                onClick: () => this.setState({ opened: !this.state.opened })
            }
        }];

        this.onOpenedStateModeChanged = this.onOpenedStateModeChanged.bind(this);
        this.onOutsideClick = this.onOutsideClick.bind(this);
        // this.setupHistory = this.setupHistory.bind(this);
    }

    componentDidMount() {
        // this.setupHistory();
    }

    // async setupHistory () {
    //     console.log('end irne',this.props.currentProposal);
    //     const res = await ProposalService.getHistory(this.props.currentProposal);
    //     let ac = [];
    //     let tt = res.data.sort(function(a, b){
    //         let t = new Date(b.ognoo) - new Date(a.ognoo);
    //         return t;
    //     });
    //     this.setState({
    //         budgetHistory: tt
    //     });
    // }

    onOpenedStateModeChanged({ value }) {
        this.setState({ openedStateMode: value });
    }

    onOutsideClick() {
        this.setState({ opened: false });
    }

    render() {
        const { opened, } = this.state;

        return (
            <React.Fragment>
                {/*<div style={{marginBottom:'15rem',}}>*/}
                {/* <Toolbar style={{marginTop:'-36px',marginLeft:'-2px'}} items={this.toolbarItems }/>*/}
                {/*</div>*/}
                <Drawer
                    opened={opened}
                    width={600}
                    component={() => <ProposalHistory currentProposal={this.props.currentProposal} crntPrps={this.props.crntPrps}/>}
                    hideOnOutsideClick={this.onOutsideClick}
                    
                    />
            </React.Fragment>
        );
    }
}

export default SlideOut;
