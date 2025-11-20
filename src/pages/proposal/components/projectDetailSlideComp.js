import React from 'react';
import ProjectDetailSlide from "./projectDetailSlide";
class ProjectDetailSlideComp extends React.Component {
    constructor(props) {
        super(props);


        this.state = {
            opened: true,
            openedStateMode: 'shrink',
            revealMode: 'slide',
            position: 'left',
            budgetHistory: [],
            sensor:props.sensor
        };

        this.toolbarItems = [{
            widget: 'dxButton',
            location: 'before',
            options: {
                icon: 'decreaseindent',
                onClick: () => {
                    this.setState({opened: !this.state.opened,});
                },
            }
        }];

        this.onOpenedStateModeChanged = this.onOpenedStateModeChanged.bind(this);
        this.onOutsideClick = this.onOutsideClick.bind(this);
    }

    componentDidMount() {
    }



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
                <ProjectDetailSlide currentProposal={this.props.currentProposal} year={this.props.year}/>
            </React.Fragment>
        );
    }
}

export default ProjectDetailSlideComp;
