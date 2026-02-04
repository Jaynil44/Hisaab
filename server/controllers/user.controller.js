import { clerkClient } from "@clerk/clerk-sdk-node";

const getUsersBatch = async (req, res) => {
    try {
        const { userIds } = req.body;

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(200).json({
                success: true,
                users: [],
            });
        }
        const users = await clerkClient.users.getUserList({
            userId: userIds,
            limit: 100, 
        });

        const formattedUsers = users.map(user => ({
            id: user.id,
            name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'Unknown',
            avatar: user.imageUrl,
            email: user.emailAddresses?.[0]?.emailAddress
        }));

        return res.status(200).json({
            success: true,
            users: formattedUsers,
        });

    } catch (error) {
        console.error("Error fetching batch users:", error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export {
    getUsersBatch
};
