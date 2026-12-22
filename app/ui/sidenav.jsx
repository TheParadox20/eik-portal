'use client'
import Link from "next/link";
import { usePathname } from "next/navigation";
import {RectangleGroupIcon, GlobeAltIcon, UserPlusIcon, Square3Stack3DIcon, UserGroupIcon, BuildingLibraryIcon, AcademicCapIcon, ArrowLeftEndOnRectangleIcon, UserCircleIcon, HomeIcon, CurrencyDollarIcon, NewspaperIcon, CreditCardIcon} from '@heroicons/react/24/outline';

export default function SideNav({control, user, onLogout}){
    let pathname = usePathname();
    const can = permission => user.permissions.includes(permission)
    const member = user.roles.includes('individual') || user.roles.includes('firm')
    const reviewer = user.permissions.some(permission => permission.startsWith('reviews.'))
    let links = [
        {
            name: "Approvals",
            icon: Square3Stack3DIcon,
            href: "/approvals",
            visible: member || reviewer,
        },

        {
            name: "Home",
            icon: HomeIcon,
            href: can("reports.view") ? "/membership" : "/",
            visible: member && user.membership_approved_at
        },
        {
            name: "Profile",
            icon: UserCircleIcon,
            href: "/profile",
            visible: member
        },
        {
            name: "Account",
            icon: CreditCardIcon,
            href: "/account",
            visible: member && user.membership_approved_at
        },
        {
            name: "Dashboard",
            icon: RectangleGroupIcon,
            href: "/",
            visible: can("reports.view")
        },
        {
            name: "Admins",
            icon: UserPlusIcon,
            href: "/admins",
            visible: can("admins.manage")
        },
        {
            name: "User Logs",
            icon: Square3Stack3DIcon,
            href: "/logs",
            visible: can("reports.view")
        },
        {
            name: "Members",
            icon: UserGroupIcon,
            href: "/members",
            visible: can("members.manage") || (user.roles.includes("firm") && user.membership_approved_at)
        },
        {
            name: "Firms",
            icon: BuildingLibraryIcon,
            href: "/firms",
            visible: can("members.manage")
        },
        {
            name: "Certificates",
            icon: AcademicCapIcon,
            href: "/certificates",
            visible: can("certificates.manage")
        },
        {
            name: "Payments",
            icon: CurrencyDollarIcon,
            href: "/payments",
            visible: can("payments.view")
        },
        {
            name: "Trainings",
            icon: NewspaperIcon,
            href: "/trainings",
            visible: can("events.manage")
        },
        {
            name: "Conferences",
            icon: GlobeAltIcon,
            href: "/conference",
            visible: can("events.manage")
        },
    ]

    return(<>
    <img className="w-48" src="/logo10.jpeg" alt="" />
    {
        links.map((link, index) => {
            if(link.visible){
                return(
                    <Link key={index} href={link.href} onClick={e=>control(false)}>
                        <div className={`flex items-center p-4 lg:p-2 2xl:p-4 ${pathname === link.href ? ' border-l-8 border-primary text-primary bg-tertiary bg-opacity-10' : ''}`}>
                            <link.icon className="w-6 h-8 mr-2"/>
                            <span className="text-sm">{link.name}</span>
                        </div>
                    </Link>
                )
            }
        })
    }
        <button className="flex items-center text-warning my-4 ml-4" onClick={onLogout}>
            <ArrowLeftEndOnRectangleIcon className="w-6 h-8 mr-2"/>
            Logout
        </button>
    </>)
}