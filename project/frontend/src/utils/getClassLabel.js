const getClassLabel = (year, omitClassPrefix=false) => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const isAugustOrLater = now.getMonth() >= 7;

    const effectiveYear = isAugustOrLater ? currentYear + 1 : currentYear;
    const diff = Number(year) - effectiveYear;

    const classPrefix = omitClassPrefix ? "" : "Class "
    const classChart = {1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX", 10: "X", 11: "XI", 12: "XII"}

    if (diff === 0) return `${classPrefix}${classChart[12]}`;
    if (diff >= 1 && diff <= 6) return `${classPrefix}${classChart[12 - diff]}`;
    return "Graduated";
};

export default getClassLabel