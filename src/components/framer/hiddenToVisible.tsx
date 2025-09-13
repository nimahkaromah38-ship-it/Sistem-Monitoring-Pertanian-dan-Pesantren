import { motion } from 'framer-motion';

export default function HiddenToVisible({
    IsClassName,
    delay,
    children,
}: {
    IsClassName?: string;
    delay?: number;
    children?: React.ReactNode;
}) {
    return (
        <motion.div
            initial={{
                opacity: 0,
            }}
            animate={{
                opacity: 1,
            }}
            transition={{
                duration: 1.5,
                delay: delay || 0,
            }}
            className={IsClassName}
        >
            {children}
        </motion.div>
    );
}
