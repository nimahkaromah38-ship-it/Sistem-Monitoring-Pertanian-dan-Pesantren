"use client";

import * as React from "react";

const highlightText: (
    text: string,
    keyword: string
) => React.JSX.Element | string = (text: string, keyword: string) => {
    if (!keyword) return text;

    const regex = new RegExp(`(${keyword})`, "gi");
    const parts = text.split(regex);

    return (
        <>
            {parts.map((part, index) =>
                regex.test(part) ? (
                    <span
                        key={index}
                        className="bg-[#184751] text-zinc-100 rounded-[0.15rem]"
                    >
                        {part}
                    </span>
                ) : (
                    part
                )
            )}
        </>
    );
};

export default highlightText;
