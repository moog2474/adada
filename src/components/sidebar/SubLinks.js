import {NavLink} from "react-router-dom"
import classes from "./SidebarMenu.module.css"
import {useEffect} from "react"
import {FaCircle} from "react-icons/fa"
import {useTranslation} from "../../hooks/useTranslation"

const SubLinks = ({item, buba, toggle, setToggle, user}) => {
  const {isMongolian} = useTranslation()
  const title = (sub) => {
    if (!isMongolian && sub?.sub_eng_name) {
      return sub?.sub_eng_name
    } else {
      return sub?.sub_name
    }
  }

  const content = item
    .sort((a, b) => a.sub_order - b.sub_order)
    .map((sub, i) => {
      return (
        <NavLink
          key={i}
          style={{
            pointerEvents: sub.parent_name === "БУСАД МОДУЛЬ" ? "none" : "fill"
          }}
          className={classes.subLink}
          to={`/${sub.sub_menu_url}`}
          activeStyle={{fontWeight: "bold"}}
          id={`${sub.parent_menu_url}_${sub.id}`}
        >
            <FaCircle className={`subIconContainer ${!toggle && classes.colorinvisible}`} size={5} color="#7b8493"/>
          <span
            style={{textAlign: "start" }}
            className={`subLinkLabel ${!toggle && classes.colorinvisible} ${["Төсвийн гүйцэтгэл", "Төсвийн тооцоолол", "Төсвийн таамаглал", "Иргэдийн оролцоо"].includes(sub.sub_name) && classes.underDev}`}
          >
            {title(sub)}
          </span>
        </NavLink>
      )
    })

  useEffect(() => {
    if (buba === 0) setToggle(true)
  }, [])

  return (
    <div
      className={`${toggle ? classes.visible : classes.invisible} ${
        toggle && classes.subContainer
      }`}
    >
      {content}
    </div>
  )
}
export default SubLinks
