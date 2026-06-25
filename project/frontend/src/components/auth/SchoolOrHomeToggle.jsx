import home from "@/assets/home.svg";
import school from "@/assets/school.svg";

const SchoolOrHomeToggle = ({registrationData, setRegistrationData}) => {
    return (
        <div className="flex flex-col gap-5 items-center">
            <div className="flex justify-between w-full">
                <p className="font-semibold">Place of login</p>
                <p className="italic">Click to select</p>
            </div>
            <div className="flex w-full select-none text-sm">
                <div onClick={() => setRegistrationData({...registrationData, temporary: false})} className={`flex-1 border px-5 py-2 border-foreground flex items-center flex-col gap-2 rounded-tl-lg rounded-bl-lg ${!registrationData.temporary ? "bg-primary/50" : "hover:bg-primary/10"}`}>
                    <img src={home} alt="" className="w-30" />
                    <p>Home</p>
                </div>
                <div onClick={() => setRegistrationData({...registrationData, temporary: true})} className={`flex-1 border px-5 py-2 border-foreground flex items-center flex-col gap-2 rounded-tr-lg rounded-br-lg ${registrationData.temporary ? "bg-primary/50" : "hover:bg-primary/10"}`}>
                    <img src={school} alt="" className="w-30" />
                    <p>School</p>
                </div>
            </div>
        </div>
    )
}

export default SchoolOrHomeToggle