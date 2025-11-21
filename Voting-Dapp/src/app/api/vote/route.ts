import { ActionGetResponse, ACTIONS_CORS_HEADERS } from '@solana/actions';

export async function GET(request: Request) {
    const actionMetadata: ActionGetResponse = {
        icon: "https://zestfulkitchen.com/wp-content/uploads/2021/09/Peanut-butter_hero_for-web-3.jpg",
        title: "Vote for your favorite type of peanut butter",
        description: "Vote between Crunchy and Smooth peanut butter",
        label: "Vote",

        links: {
            actions: [
                {
                    type: "message",
                    label: "Vote for Crunchy",
                    href: "/api/vote/crunchy"
                },
                {
                    type:"message",
                    label: "Vote for Smooth",
                    href: "/api/vote/smooth"
                },
            ]
        },
    };

    return Response.json(actionMetadata, { headers : ACTIONS_CORS_HEADERS });
}

export async function POST(request: Request) {
    const url = new URL(request.url);
    const candidate = url.searchParams.get("candidate");

    if(candidate != "crunchy" && candidate != "smooth"){
        return new Response("Invalid Candidate", { status: 400, headers: ACTIONS_CORS_HEADERS });
    }
    
    const connection = new Connection("http://127.0.0.1:8899", "confirmed")
}