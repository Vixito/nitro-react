import { Game2AccountGameStatusMessageEvent, Game2AccountGameStatusMessageParser, Game2GetAccountGameStatusMessageComposer, GameConfigurationData, GameListMessageEvent, GameStatusMessageEvent, GetGameListMessageComposer, GetGameStatusMessageComposer, LoadGameUrlEvent } from '@nitrots/nitro-renderer';
import { useEffect, useState } from 'react';
import { useBetween } from 'use-between';
import { SendMessageComposer } from '../../api';
import { useMessageEvent } from '../events';

const useGameCenterState = () => 
{
    const [ isVisible, setIsVisible ] = useState<boolean>(false);
    const [ isSnowStormLobbyVisible, setIsSnowStormLobbyVisible ] = useState<boolean>(false);
    const [ isSnowStormPlaying, setIsSnowStormPlaying ] = useState<boolean>(false);
    const [ isBattleBallPlaying, setIsBattleBallPlaying ] = useState<boolean>(false);
    const [ isWobbleSquabblePlaying, setIsWobbleSquabblePlaying ] = useState<boolean>(false);
    const [ isFastFoodPlaying, setIsFastFoodPlaying ] = useState<boolean>(false);
    const [ isSpeedwayPlaying, setIsSpeedwayPlaying ] = useState<boolean>(false);
    const [ games, setGames ] = useState<GameConfigurationData[]>(null);
    const [ selectedGame, setSelectedGame ] = useState<GameConfigurationData>(null);
    const [ accountStatus, setAccountStatus ] = useState<Game2AccountGameStatusMessageParser>(null);
    const [ gameOffline, setGameOffline ] = useState<boolean>(false);
    const [ gameURL, setGameURL ] = useState<string>(null);

    useMessageEvent<GameListMessageEvent>(GameListMessageEvent, event => 
    {
        let parser = event.getParser();

        if(!parser || !parser.games || !parser.games.length) return;

        setGames(parser.games);
        
        if(!selectedGame)
        {
            setSelectedGame(parser.games[0]);
            SendMessageComposer(new GetGameStatusMessageComposer(parser.games[0].gameId));
            SendMessageComposer(new Game2GetAccountGameStatusMessageComposer(parser.games[0].gameId));
        }
    });

    useMessageEvent<Game2AccountGameStatusMessageEvent>(Game2AccountGameStatusMessageEvent, event => 
    {
        let parser = event.getParser();

        if(!parser) return;

        setAccountStatus(parser);
    });

    useMessageEvent<GameStatusMessageEvent>(GameStatusMessageEvent, event => 
    {
        let parser = event.getParser();

        if(!parser) return;

        setGameOffline(parser.isInMaintenance);
    });

    useMessageEvent<LoadGameUrlEvent>(LoadGameUrlEvent, event => 
    {
        let parser = event.getParser();

        if(!parser || !parser.url) return;

        setIsVisible(false);
        setIsSnowStormLobbyVisible(false);

        const urlLower = parser.url.toLowerCase();
        let targetUrl = parser.url;

        if (urlLower.includes('snowstorm') || urlLower.includes('snowwar'))
        {
            setIsSnowStormPlaying(true);
            return;
        }
        else if (urlLower.includes('battleball'))
        {
            setIsBattleBallPlaying(true);
            return;
        }
        else if (urlLower.includes('wobblesquabble') || urlLower.includes('wobble'))
        {
            setIsWobbleSquabblePlaying(true);
            return;
        }
        else if (urlLower.includes('basejump') || urlLower.includes('fastfood'))
        {
            setIsFastFoodPlaying(true);
            return;
        }
        else if (urlLower.includes('slotcar') || urlLower.includes('speedway'))
        {
            setIsSpeedwayPlaying(true);
            return;
        }
        else if (targetUrl.startsWith('/game/games/')) targetUrl = targetUrl.replace('/game/games/', '/games/');

        setGameURL(targetUrl);
    });

    const selectGame = (game: GameConfigurationData) =>
    {
        if(!game) return;
        setSelectedGame(game);
        SendMessageComposer(new GetGameStatusMessageComposer(game.gameId));
        SendMessageComposer(new Game2GetAccountGameStatusMessageComposer(game.gameId));
    };

    useEffect(()=>
    {
        if(isVisible) 
        {
            SendMessageComposer(new GetGameListMessageComposer());
        }
    },[ isVisible ]);

    return {
        isVisible, setIsVisible,
        isSnowStormLobbyVisible, setIsSnowStormLobbyVisible,
        isSnowStormPlaying, setIsSnowStormPlaying,
        isBattleBallPlaying, setIsBattleBallPlaying,
        isWobbleSquabblePlaying, setIsWobbleSquabblePlaying,
        isFastFoodPlaying, setIsFastFoodPlaying,
        isSpeedwayPlaying, setIsSpeedwayPlaying,
        games,
        accountStatus,
        selectedGame, setSelectedGame: selectGame,
        gameOffline,
        gameURL, setGameURL
    }
}

export const useGameCenter = () => useBetween(useGameCenterState);
