import { motion } from "framer-motion";

export const ContainerLoginAnimate = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    return (
        <motion.div
            drag
            dragConstraints={{
                top: -50,
                left: -50,
                right: 50,
                bottom: 50,
            }}
            initial={{
                opacity: 0,
                scale: 0.8,
            }}
            animate={{
                opacity: 1,
                scale: 1,
            }}
            transition={{
                duration: 1,
            }}
            className="w-full max-w-md py-6 px-5 rounded-xl bg-zinc-100 border-2 border-zinc-300 shadow-2xl shadow-zinc-500 lg:flex lg:flex-row-reverse lg:max-w-5xl lg:p-0"
        >
            {children}
        </motion.div>
    );
};

export const LogoLoginAnimate = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    return (
        <motion.div
            initial={{
                opacity: 0,
            }}
            animate={{
                opacity: 1,
            }}
            transition={{
                delay: 1,
                duration: 0.3,
            }}
            className="flex justify-center w-full lg:w-2/3 lg:border-l-2 lg:border-zinc-300"
        >
            {children}
        </motion.div>
    );
};

export const LabelLoginAnimate = ({
    children,
    delay,
    top
}: {
    children: React.ReactNode;
    delay: number;
    top?: string
}) => {
    return (
        <motion.p
            initial={{
                scale: 0,
                opacity: 0,
            }}
            animate={{
                scale: 1,
                opacity: 1,
            }}
            transition={{
                delay: delay,
                duration: 0.3,
            }}
            className={`px-3 text-sm font-semibold text-zinc-800 ${top}`}
        >
            {children}
        </motion.p>
    );
};

export const InputLoginAnimate = ({
    children,
    delay,
}: {
    children: React.ReactNode;
    delay: number;
}) => {
    return (
        <motion.div
            initial={{
                y: -30,
                opacity: 0,
            }}
            animate={{
                y: 0,
                opacity: 1,
            }}
            transition={{
                delay: delay,
                duration: 0.3,
            }}
            className="flex flex-col mt-3 relative"
        >
            {children}
        </motion.div>
    );
};

export const ButtonLoginAnimate = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    return (
        <motion.div
            initial={{
                scale: 0,
                opacity: 0,
            }}
            animate={{
                scale: 1,
                opacity: 1,
            }}
            transition={{
                delay: 1.9,
                duration: 0.3,
            }}
            className="mt-6 w-full"
        >{children}</motion.div>
    );
};

export const FooterLoginAnimate = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    return (
        <motion.p
            initial={{
                scale: 0,
                opacity: 0,
            }}
            animate={{
                scale: 1,
                opacity: 1,
            }}
            transition={{
                delay: 2.2,
                duration: 0.3,
            }}
            className="text-sm text-zinc-800 mt-5 w-full text-center"
        >
            {children}
        </motion.p>
    );
};
